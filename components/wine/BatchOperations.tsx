"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Check, X, Eye, EyeOff, Trash2 } from "lucide-react";
import type { Wine } from "@/lib/types";
import { deleteDocument } from "@/lib/firebase/firestore";
import { deleteFile } from "@/lib/firebase/storage";

interface BatchOperationsProps {
  wines: Wine[];
  selectedWines: string[];
  onSelectionChange: (wineIds: string[]) => void;
  onWinesUpdate: () => void;
}

export function BatchOperations({
  wines,
  selectedWines,
  onSelectionChange,
  onWinesUpdate,
}: BatchOperationsProps) {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleBatchPublish = async (publish: boolean) => {
    if (selectedWines.length === 0) return;

    setIsProcessing(true);
    try {
      // This would require a batch update function in Firestore
      // For now, we'll update individually
      const promises = selectedWines.map(async (wineId) => {
        const wine = wines.find((w) => w.id === wineId);
        if (!wine) return;

        // Update wine in Firestore
        const { saveWine } = await import("@/lib/firebase/firestore");
        await saveWine(wineId, { ...wine, isPublished: publish });
      });

      await Promise.all(promises);

      toast({
        title: "Success",
        description: `${selectedWines.length} wine(s) ${
          publish ? "published" : "unpublished"
        }`,
      });

      onSelectionChange([]);
      onWinesUpdate();
    } catch (error) {
      console.error("Error updating wines:", error);
      toast({
        title: "Error",
        description: "Error updating wines",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedWines.length === 0) return;
    if (
      !confirm(
        `Are you sure you want to delete ${selectedWines.length} wine(s)?`
      )
    ) {
      return;
    }

    setIsProcessing(true);
    try {
      const promises = selectedWines.map(async (wineId) => {
        const wine = wines.find((w) => w.id === wineId);
        if (!wine) return;

        // Delete images from storage
        // Note: We'd need to extract the path from the URL
        // For now, we'll just delete the document
        // In production, you'd want to extract the Firebase Storage path from the URL

        // Delete wine document
        await deleteDocument("wines", wineId);
      });

      await Promise.all(promises);

      toast({
        title: "Success",
        description: `${selectedWines.length} wine(s) deleted`,
      });

      onSelectionChange([]);
      onWinesUpdate();
    } catch (error) {
      console.error("Error deleting wines:", error);
      toast({
        title: "Error",
        description: "Error deleting wines",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (selectedWines.length === 0) {
    return null;
  }

  return (
    <Card className="mb-4 border-primary/50 bg-primary/5">
      <CardHeader>
        <CardTitle className="text-sm">
          {selectedWines.length} wine(s) selected
        </CardTitle>
        <CardDescription>Batch operations</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleBatchPublish(true)}
            disabled={isProcessing}
          >
            <Eye className="mr-2 h-4 w-4" />
            Publish Selected
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleBatchPublish(false)}
            disabled={isProcessing}
          >
            <EyeOff className="mr-2 h-4 w-4" />
            Unpublish Selected
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleBatchDelete}
            disabled={isProcessing}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Selected
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectionChange([])}
            disabled={isProcessing}
          >
            <X className="mr-2 h-4 w-4" />
            Clear Selection
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
