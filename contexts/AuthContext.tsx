"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase/config";
import { getUserProfile, saveUserProfile } from "@/lib/firebase/firestore";
import type { UserProfile } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUserProfile = async () => {
    if (!user) {
      setUserProfile(null);
      return;
    }

    try {
      let profile = await getUserProfile(user.uid);

      // Create profile if it doesn't exist
      if (!profile) {
        const newProfile: Partial<UserProfile> = {
          uid: user.uid,
          email: user.email || "",
          displayName:
            user.displayName || user.email?.split("@")[0] || "Usuario",
          role: "winery_owner",
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
        };

        await saveUserProfile(user.uid, newProfile);
        profile = { ...newProfile, uid: user.uid } as UserProfile;
      } else {
        // Update last login
        await saveUserProfile(user.uid, {
          lastLogin: new Date().toISOString(),
        });
      }

      setUserProfile(profile);
    } catch (error) {
      console.error("Error loading user profile:", error);
      setUserProfile(null);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(true);

      if (firebaseUser) {
        await refreshUserProfile();
      } else {
        setUserProfile(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value: AuthContextType = {
    user,
    userProfile,
    loading,
    refreshUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
