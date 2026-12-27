import api from "@/lib/api";
import type { AdminAnalyticsResponse } from "@/types/admin-analytics";

export const getAdminAnalytics = async (): Promise<AdminAnalyticsResponse> => {
  const response = await api.get<AdminAnalyticsResponse>(
    "/api/admin/analytics"
  );

  return response.data;
};