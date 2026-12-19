"use client";

import { useEffect } from "react";
import { configureAnalytics } from "./client";

export default function AnalyticsBootstrap({ containerId }: { containerId?: string }) {
  useEffect(() => {
    configureAnalytics(containerId);
  }, [containerId]);
  return null;
}
