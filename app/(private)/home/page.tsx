"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { logOut } from "@/lib/firebase/auth";
import { getWineryByUserId } from "@/lib/firebase/firestore";
import { getWinesByWineryId } from "@/lib/firebase/firestore";
import { generateCollectionPDF } from "@/lib/utils/pdf";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { WineryGeneralInfo, Wine } from "@/lib/types";
import {
  LogOut,
  Plus,
  Building2,
  Wine as WineIcon,
  TrendingUp,
  FileDown,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { AdminNav } from "@/components/shared/AdminNav";
import { NotificationCenter } from "@/components/shared/NotificationCenter";
import type { Notification } from "@/lib/utils/notifications";

export default function HomePage() {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [winery, setWinery] = useState<WineryGeneralInfo | null>(null);
  const [wines, setWines] = useState<Wine[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (user) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const wineryData = await getWineryByUserId(user.uid);
      setWinery(wineryData);

      if (wineryData) {
        const winesData = await getWinesByWineryId(wineryData.id);
        setWines(winesData);
      }
    } catch {
      // Error handled in toast
      toast({
        title: "Error",
        description: "Error loading data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logOut();
      router.push("/auth/login");
    } catch (error) {
      toast({
        title: "Error",
        description: "Error logging out",
        variant: "destructive",
      });
    }
  };

  const handleExportCollectionPDF = async () => {
    if (wines.length === 0 || !winery) return;
    try {
      await generateCollectionPDF(wines, winery);
      toast({
        title: "Success",
        description: "PDF generated successfully",
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        title: "Error",
        description: "Error generating PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleDismiss = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome, {userProfile?.displayName || user?.email}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationCenter
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onDismiss={handleDismiss}
              onClearAll={handleClearAll}
            />
            <AdminNav />
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Winery Info Card */}
        {winery ? (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    {winery.name}
                  </CardTitle>
                  <CardDescription>
                    {winery.foundedOn ? `Founded in ${winery.foundedOn}` : ""}
                  </CardDescription>
                </div>
                <Link href="/winery-form">
                  <Button variant="outline">Edit Winery</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">Collections</p>
                  <p className="text-2xl font-bold">{winery.collections}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Vineyards Surface
                  </p>
                  <p className="text-2xl font-bold">
                    {winery.vineyardsSurface} ha
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Bottles/Year</p>
                  <p className="text-2xl font-bold">
                    {winery.noOfBottlesProducedPerYear}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Setup your Winery</CardTitle>
              <CardDescription>
                Start by completing your winery information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/winery-form">
                <Button>
                  <Building2 className="mr-2 h-4 w-4" />
                  Complete Winery Information
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Wines Section */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Your Wines</h2>
          <div className="flex gap-2">
            {wines.length > 0 && (
              <>
                <Button variant="outline" onClick={handleExportCollectionPDF}>
                  <FileDown className="mr-2 h-4 w-4" />
                  Export PDF
                </Button>
                <Link href="/analytics">
                  <Button variant="outline">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Analytics
                  </Button>
                </Link>
              </>
            )}
            <Link href="/wine-form">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Wine
              </Button>
            </Link>
          </div>
        </div>

        {wines.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <WineIcon className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="mb-4 text-lg font-semibold">
                You don't have any wines registered
              </p>
              <p className="mb-4 text-center text-muted-foreground">
                Start by adding your first wine to the collection
              </p>
              <Link href="/wine-form">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Wine
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {wines.slice(0, 6).map((wine) => (
              <Card key={wine.id} className="overflow-hidden">
                {/* Wine Image Thumbnail */}
                <div className="relative h-48 w-full bg-muted">
                  {wine.wineImageUrl ? (
                    <Image
                      src={wine.wineImageUrl}
                      alt={wine.wineCollectionName}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <WineIcon className="h-16 w-16 text-muted-foreground/50" />
                    </div>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {wine.wineCollectionName}
                  </CardTitle>
                  <CardDescription>{wine.wineryName}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm">
                      <span className="text-muted-foreground">Country:</span>{" "}
                      {wine.country}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">Type:</span>{" "}
                      {wine.wineType}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">Color:</span>{" "}
                      {wine.wineColour}
                    </p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link
                      href={`/wine-form?wineId=${wine.id}`}
                      className="flex-1"
                    >
                      <Button variant="outline" className="w-full">
                        Edit
                      </Button>
                    </Link>
                    <Link href={`/wine/${wine.id}`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        View
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
