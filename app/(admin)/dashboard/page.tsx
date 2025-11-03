"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getAllUsers, getAllWineries, getAllWines } from "@/lib/firebase/admin";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Users,
  Building2,
  Wine,
  UserCheck,
  TrendingUp,
  Shield,
} from "lucide-react";
import type {
  UserProfile,
  WineryGeneralInfo,
  Wine as WineType,
} from "@/lib/types";

interface Stats {
  totalUsers: number;
  totalWineries: number;
  totalWines: number;
  publishedWines: number;
  activeWineries: number;
  recentUsers: number;
}

export default function AdminDashboardPage() {
  const { userProfile } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalWineries: 0,
    totalWines: 0,
    publishedWines: 0,
    activeWineries: 0,
    recentUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentUsers, setRecentUsers] = useState<UserProfile[]>([]);
  const [recentWineries, setRecentWineries] = useState<WineryGeneralInfo[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [users, wineries, wines] = await Promise.all([
        getAllUsers(),
        getAllWineries(),
        getAllWines(),
      ]);

      // Calculate statistics
      const now = new Date();
      const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const recentUsersCount = users.filter(
        (user) => new Date(user.createdAt) >= last7Days
      ).length;

      const activeWineries = wineries.filter((w) => {
        const lastUpdated = new Date(w.updatedAt);
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return lastUpdated >= last30Days;
      }).length;

      const publishedWinesCount = wines.filter((w) => w.isPublished).length;

      setStats({
        totalUsers: users.length,
        totalWineries: wineries.length,
        totalWines: wines.length,
        publishedWines: publishedWinesCount,
        activeWineries,
        recentUsers: recentUsersCount,
      });

      // Get recent users and wineries
      setRecentUsers(
        users
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
          .slice(0, 5)
      );

      setRecentWineries(
        wineries
          .sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          )
          .slice(0, 5)
      );
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading statistics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="text-muted-foreground">
            Welcome, {userProfile?.displayName}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                {stats.recentUsers} new this week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Wineries
              </CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalWineries}</div>
              <p className="text-xs text-muted-foreground">
                {stats.activeWineries} active this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Wines</CardTitle>
              <Wine className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalWines}</div>
              <p className="text-xs text-muted-foreground">
                {stats.publishedWines} published
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Published Wines
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.publishedWines}</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalWines > 0
                  ? Math.round((stats.publishedWines / stats.totalWines) * 100)
                  : 0}
                % of total
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Recent Users */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Users</CardTitle>
              <CardDescription>
                Latest users registered on the platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentUsers.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No users registered
                  </p>
                ) : (
                  recentUsers.map((user) => (
                    <div
                      key={user.uid}
                      className="flex items-center justify-between border-b pb-2"
                    >
                      <div>
                        <p className="font-medium">{user.displayName}</p>
                        <p className="text-sm text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {user.role === "admin" && (
                          <Shield className="h-4 w-4 text-primary" />
                        )}
                        <span className="text-xs text-muted-foreground">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <Link href="/admin/users">
                <Button variant="outline" className="mt-4 w-full">
                  View All Users
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Recent Wineries */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Wineries</CardTitle>
              <CardDescription>Wineries updated recently</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentWineries.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No wineries registered
                  </p>
                ) : (
                  recentWineries.map((winery) => (
                    <div
                      key={winery.id}
                      className="flex items-center justify-between border-b pb-2"
                    >
                      <div>
                        <p className="font-medium">{winery.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Founded in {winery.foundedOn}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(winery.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <Link href="/admin/wineries">
                <Button variant="outline" className="mt-4 w-full">
                  Manage Wineries
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <Link href="/admin/users">
                <Button variant="outline" className="w-full">
                  <UserCheck className="mr-2 h-4 w-4" />
                  Manage Users
                </Button>
              </Link>
              <Link href="/admin/wineries">
                <Button variant="outline" className="w-full">
                  <Building2 className="mr-2 h-4 w-4" />
                  Manage Wineries
                </Button>
              </Link>
              <Link href="/admin/wines">
                <Button variant="outline" className="w-full">
                  <Wine className="mr-2 h-4 w-4" />
                  Manage Wines
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
