"use client";

import { useAuth } from "@/contexts/AuthContext";
import { isAdmin } from "@/lib/firebase/admin";
import Link from "next/link";
import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AdminNav() {
  const { userProfile } = useAuth();

  if (!userProfile || !isAdmin(userProfile)) {
    return null;
  }

  return (
    <Link href="/admin/dashboard">
      <Button variant="outline" size="sm">
        <Shield className="mr-2 h-4 w-4" />
        Panel Admin
      </Button>
    </Link>
  );
}
