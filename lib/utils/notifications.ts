/**
 * Notification utilities for system alerts and email notifications
 */

import type { Wine, WineryGeneralInfo } from "@/lib/types";

export type NotificationType = "success" | "error" | "warning" | "info";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
}

/**
 * Generate notification for wine creation
 */
export function createWineCreatedNotification(wine: Wine): Notification {
  return {
    id: `wine-created-${wine.id}`,
    type: "success",
    title: "Wine Created",
    message: `${wine.wineCollectionName} has been successfully created.`,
    timestamp: new Date(),
    read: false,
    actionUrl: `/wine/${wine.id}`,
    actionLabel: "View Wine",
  };
}

/**
 * Generate notification for wine publication
 */
export function createWinePublishedNotification(wine: Wine): Notification {
  return {
    id: `wine-published-${wine.id}`,
    type: "success",
    title: "Wine Published",
    message: `${wine.wineCollectionName} is now publicly visible.`,
    timestamp: new Date(),
    read: false,
    actionUrl: `/explorer`,
    actionLabel: "View in Explorer",
  };
}

/**
 * Generate notification for winery update
 */
export function createWineryUpdatedNotification(
  winery: WineryGeneralInfo
): Notification {
  return {
    id: `winery-updated-${winery.id}`,
    type: "info",
    title: "Winery Updated",
    message: `Your winery information has been updated.`,
    timestamp: new Date(),
    read: false,
    actionUrl: `/home`,
    actionLabel: "View Dashboard",
  };
}

/**
 * Generate notification for admin action
 */
export function createAdminActionNotification(
  action: string,
  details: string
): Notification {
  return {
    id: `admin-action-${Date.now()}`,
    type: "info",
    title: `Admin Action: ${action}`,
    message: details,
    timestamp: new Date(),
    read: false,
  };
}

/**
 * Email notification templates (for future implementation with email service)
 */
export const emailTemplates = {
  winePublished: (wine: Wine) => ({
    subject: `Your wine "${wine.wineCollectionName}" is now published`,
    html: `
      <h2>Wine Published Successfully</h2>
      <p>Your wine <strong>${wine.wineCollectionName}</strong> from <strong>${wine.wineryName}</strong> is now publicly visible in the wine explorer.</p>
      <p><a href="${process.env.NEXT_PUBLIC_BASE_URL}/wine/${wine.id}">View your wine</a></p>
    `,
    text: `Your wine "${wine.wineCollectionName}" is now published and visible in the wine explorer.`,
  }),

  welcome: (userName: string) => ({
    subject: "Welcome to Wine Traceability Platform",
    html: `
      <h2>Welcome, ${userName}!</h2>
      <p>Thank you for joining our wine traceability platform. Start by setting up your winery information and adding your first wine collection.</p>
      <p><a href="${process.env.NEXT_PUBLIC_BASE_URL}/home">Go to Dashboard</a></p>
    `,
    text: `Welcome to Wine Traceability Platform! Start by setting up your winery information.`,
  }),

  wineAdded: (wine: Wine) => ({
    subject: `New wine added: ${wine.wineCollectionName}`,
    html: `
      <h2>New Wine Added</h2>
      <p>You have successfully added <strong>${
        wine.wineCollectionName
      }</strong> to your collection.</p>
      <p>${
        wine.isPublished
          ? "The wine is published and visible to the public."
          : "The wine is saved as a draft."
      }</p>
      <p><a href="${process.env.NEXT_PUBLIC_BASE_URL}/wine/${
      wine.id
    }">View wine details</a></p>
    `,
    text: `You have successfully added "${wine.wineCollectionName}" to your collection.`,
  }),
};

/**
 * System alert types
 */
export type SystemAlertType = "maintenance" | "update" | "warning" | "info";

export interface SystemAlert {
  id: string;
  type: SystemAlertType;
  title: string;
  message: string;
  startDate: Date;
  endDate?: Date;
  dismissible: boolean;
  priority: "low" | "medium" | "high";
}

/**
 * Get active system alerts
 */
export function getActiveAlerts(): SystemAlert[] {
  const now = new Date();

  // Example alerts - in production, these would come from a database
  const alerts: SystemAlert[] = [
    // You can add system-wide alerts here
    // {
    //   id: "maintenance-1",
    //   type: "maintenance",
    //   title: "Scheduled Maintenance",
    //   message: "System maintenance scheduled for this weekend.",
    //   startDate: new Date(now.getTime() - 24 * 60 * 60 * 1000),
    //   endDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
    //   dismissible: true,
    //   priority: "medium",
    // },
  ];

  return alerts.filter(
    (alert) =>
      alert.startDate <= now && (!alert.endDate || alert.endDate >= now)
  );
}
