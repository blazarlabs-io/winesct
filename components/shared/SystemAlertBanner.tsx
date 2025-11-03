"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, X, Info, Wrench, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { SystemAlert } from "@/lib/utils/notifications";
import { getActiveAlerts } from "@/lib/utils/notifications";

export function SystemAlertBanner() {
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    const activeAlerts = getActiveAlerts();
    setAlerts(activeAlerts);

    // Load dismissed alerts from localStorage
    const dismissed = localStorage.getItem("dismissedAlerts");
    if (dismissed) {
      setDismissedAlerts(new Set(JSON.parse(dismissed)));
    }
  }, []);

  const handleDismiss = (alertId: string) => {
    const newDismissed = new Set(dismissedAlerts);
    newDismissed.add(alertId);
    setDismissedAlerts(newDismissed);
    localStorage.setItem(
      "dismissedAlerts",
      JSON.stringify(Array.from(newDismissed))
    );
  };

  const visibleAlerts = alerts.filter(
    (alert) => !dismissedAlerts.has(alert.id)
  );

  if (visibleAlerts.length === 0) {
    return null;
  }

  const getAlertIcon = (type: SystemAlert["type"]) => {
    switch (type) {
      case "maintenance":
        return <Wrench className="h-5 w-5" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5" />;
      case "update":
        return <Bell className="h-5 w-5" />;
      case "info":
        return <Info className="h-5 w-5" />;
    }
  };

  const getAlertColor = (type: SystemAlert["type"]) => {
    switch (type) {
      case "maintenance":
        return "border-yellow-500 bg-yellow-500/10";
      case "warning":
        return "border-red-500 bg-red-500/10";
      case "update":
        return "border-blue-500 bg-blue-500/10";
      case "info":
        return "border-blue-500 bg-blue-500/10";
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 p-4 space-y-2">
      {visibleAlerts.map((alert) => (
        <Card key={alert.id} className={`border ${getAlertColor(alert.type)}`}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{getAlertIcon(alert.type)}</div>
              <div className="flex-1">
                <h3 className="font-semibold">{alert.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {alert.message}
                </p>
              </div>
              {alert.dismissible && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDismiss(alert.id)}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
