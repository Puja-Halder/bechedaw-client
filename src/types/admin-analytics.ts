export interface AnalyticsStatusCount {
  _id: string;
  count: number;
}

export interface AnalyticsOrderStatus extends AnalyticsStatusCount {
  totalOrderValue: number;
}

export interface MonthlyRevenue {
  year: number;
  month: number;
  revenue: number;
  paymentCount: number;
}

export interface PopularCategory {
  categoryId: string;
  categoryName: string;
  listingCount: number;
  totalViews: number;
}

export interface MonthlyOrder {
  year: number;
  month: number;
  orderCount: number;
  deliveredCount: number;
  cancelledCount: number;
}

export interface MonthlySellerApplication {
  year: number;
  month: number;
  applicationCount: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
}

export interface SellerPerformance {
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  orderCount: number;
  revenue: number;
}

export interface AdminAnalytics {
  generatedAt: string;
  reportingPeriod: {
    months: number;
    startDate: string;
  };
  users: {
    total: number;
    users: number;
    sellers: number;
    admins: number;
  };
  listings: {
    total: number;
    byStatus: AnalyticsStatusCount[];
  };
  orders: {
    total: number;
    byStatus: AnalyticsOrderStatus[];
  };
  payments: {
    totalRevenue: number;
    successfulPayments: number;
    pendingPayments: number;
    failedPayments: number;
    cancelledPayments: number;
    refundedPayments: number;
  };
  monthlyRevenue: MonthlyRevenue[];
  popularCategories: PopularCategory[];
  monthlyOrders: MonthlyOrder[];
  sellerApplications: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  monthlySellerApplications: MonthlySellerApplication[];
  sellerPerformance: SellerPerformance[];
}

export interface AdminAnalyticsResponse {
  success: boolean;
  message: string;
  data: AdminAnalytics;
}