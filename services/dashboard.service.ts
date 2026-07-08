import {
  dashboardMetrics,
  floorTables,
  inventoryAlerts,
  moduleSummaries,
  recentOrders,
  salesSeries
} from "@/mock/dashboard";
import { mockResponse } from "@/services/mock-client";

export const dashboardService = {
  async getOverview() {
    return mockResponse({
      metrics: dashboardMetrics,
      salesSeries,
      recentOrders,
      inventoryAlerts,
      floorTables,
      moduleSummaries
    });
  }
};
