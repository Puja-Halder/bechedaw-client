"use client";

import { useCallback, useEffect, useState } from "react";
import type { ElementType, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  RefreshCw,
  Users,
  Package,
  ShoppingBag,
  Wallet,
  ChartColumnIncreasing,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getAdminAnalytics } from "@/services/admin-analytics.service";
import type {
  AdminAnalytics,
  AnalyticsStatusCount,
} from "@/types/admin-analytics";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-BD").format(value || 0);

const formatMonth = (year: number, month: number) =>
  new Date(year, month - 1).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });

const statusColors: Record<string, string> = {
  approved: "bg-green-500",
  pending: "bg-yellow-500",
  rejected: "bg-red-500",
  sold: "bg-blue-500",
  inactive: "bg-gray-400",
  delivered: "bg-green-500",
  cancelled: "bg-red-500",
  confirmed: "bg-blue-500",
  processing: "bg-indigo-500",
  shipped: "bg-purple-500",
};

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  description: string;
  icon: ElementType;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-extrabold text-gray-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={23} />
        </div>
      </div>

      <p className="mt-4 text-xs text-gray-500">{description}</p>
    </div>
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>

      {children}
    </section>
  );
}

function StatusList({
  items,
  total,
}: {
  items: AnalyticsStatusCount[];
  total: number;
}) {
  if (!items.length) {
    return (
      <p className="text-sm text-gray-500">
        No status data available.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {items.map((item) => {
        const percentage =
          total > 0 ? Math.min((item.count / total) * 100, 100) : 0;

        return (
          <div key={item._id}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-medium capitalize text-gray-700">
                {(item._id || "unknown").replaceAll("-", " ")}
              </span>

              <span className="text-sm font-bold text-gray-900">
                {formatNumber(item.count)}
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full ${
                  statusColors[item._id] || "bg-blue-500"
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

type MonthlyChartItem = {
  year: number;
  month: number;
  revenue?: number;
  orderCount?: number;
};

function MonthlyBarChart({
  items,
  valueKey,
  label,
  color,
  formatter,
}: {
  items: MonthlyChartItem[];
  valueKey: "revenue" | "orderCount";
  label: string;
  color: string;
  formatter: (value: number) => string;
}) {
  if (!items.length) {
    return (
      <p className="text-sm text-gray-500">
        No monthly data available.
      </p>
    );
  }

  const sortedItems = [...items].sort(
    (a, b) => a.year - b.year || a.month - b.month
  );

  const maxValue = Math.max(
    ...sortedItems.map((item) => item[valueKey] || 0),
    1
  );

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <span className="text-xs text-gray-400">Monthly</span>
      </div>

      <div className="flex h-56 items-end gap-2 overflow-x-auto pb-2">
        {sortedItems.map((item) => {
          const value = item[valueKey] || 0;
          const height =
            value > 0 ? Math.max((value / maxValue) * 100, 4) : 0;

          return (
            <div
              key={`${item.year}-${item.month}`}
              className="group flex min-w-0 flex-1 flex-col items-center justify-end"
            >
              <span className="mb-2 hidden whitespace-nowrap text-xs font-semibold text-gray-700 group-hover:block">
                {formatter(value)}
              </span>

              <div className="flex h-40 w-full items-end justify-center">
                <div
                  className={`w-full max-w-12 rounded-t-md ${color} transition-opacity group-hover:opacity-75`}
                  style={{ height: `${height}%` }}
                  title={`${formatMonth(item.year, item.month)}: ${formatter(value)}`}
                />
              </div>

              <span className="mt-3 whitespace-nowrap text-[10px] text-gray-500">
                {formatMonth(item.year, item.month)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        role?: string;
        isBlocked?: boolean;
      }
    | undefined;

  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await getAdminAnalytics();

      if (!response.success || !response.data) {
        throw new Error(
          response.message || "Unable to load analytics."
        );
      }

      setAnalytics(response.data);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to load analytics data.";

      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (user?.isBlocked) {
      toast.error("Your account has been blocked.");
      router.replace("/login");
      return;
    }

    if (user?.role !== "admin") {
      router.replace("/");
      return;
    }

    fetchAnalytics();
  }, [
    session,
    isPending,
    user?.role,
    user?.isBlocked,
    router,
    fetchAnalytics,
  ]);

  if (
    isPending ||
    !session ||
    user?.role !== "admin" ||
    user?.isBlocked
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-4 text-sm text-gray-600">
            Loading platform analytics...
          </p>
        </div>
      </main>
    );
  }

  if (!analytics) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto text-red-500" size={40} />

          <h1 className="mt-4 text-xl font-bold text-gray-900">
            Analytics could not be loaded
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Please check your connection and try again.
          </p>

          <button
            onClick={() => fetchAnalytics()}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </button>

          <Link
            href="/admin"
            className="mt-4 block text-sm font-semibold text-blue-600"
          >
            Back to Admin Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const listingStatusTotal = analytics.listings.byStatus.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const orderStatusTotal = analytics.orders.byStatus.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const paymentStats = [
    {
      label: "Successful",
      value: analytics.payments.successfulPayments,
      icon: CheckCircle,
      color: "text-green-600",
    },
    {
      label: "Pending",
      value: analytics.payments.pendingPayments,
      icon: Clock,
      color: "text-yellow-600",
    },
    {
      label: "Failed",
      value: analytics.payments.failedPayments,
      icon: XCircle,
      color: "text-red-600",
    },
    {
      label: "Cancelled",
      value: analytics.payments.cancelledPayments,
      icon: AlertCircle,
      color: "text-gray-500",
    },
    {
      label: "Refunded",
      value: analytics.payments.refundedPayments,
      icon: RefreshCw,
      color: "text-purple-600",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 lg:px-8">
          <Link href="/" className="text-2xl font-extrabold text-[#102A56]">
            Beche<span className="text-blue-600">daw</span>
            <span className="ml-2 text-sm font-semibold text-gray-500">
              Admin
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <ArrowLeft size={16} />
              Admin Dashboard
            </Link>

            <button
              onClick={() => fetchAnalytics(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-600">
            <ChartColumnIncreasing size={18} />
            Platform Overview
          </div>

          <h1 className="text-3xl font-extrabold text-gray-900">
            Platform Analytics
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Monitor marketplace activity, revenue, listings, orders, and seller
            performance.
          </p>

          <p className="mt-2 text-xs text-gray-400">
            Last generated:{" "}
            {new Date(analytics.generatedAt).toLocaleString()}
          </p>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Users"
            value={formatNumber(analytics.users.total)}
            description={`${formatNumber(analytics.users.users)} buyers · ${formatNumber(analytics.users.sellers)} sellers`}
            icon={Users}
            color="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Total Listings"
            value={formatNumber(analytics.listings.total)}
            description="Marketplace listings across all statuses"
            icon={Package}
            color="bg-purple-50 text-purple-600"
          />

          <StatCard
            title="Total Orders"
            value={formatNumber(analytics.orders.total)}
            description="All recorded marketplace orders"
            icon={ShoppingBag}
            color="bg-orange-50 text-orange-600"
          />

          <StatCard
            title="Total Revenue"
            value={formatCurrency(analytics.payments.totalRevenue)}
            description={`${formatNumber(analytics.payments.successfulPayments)} successful payments`}
            icon={Wallet}
            color="bg-green-50 text-green-600"
          />
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <SectionCard
            title="Monthly Revenue"
            description="Successful payment revenue over the reporting period."
          >
            <MonthlyBarChart
              items={analytics.monthlyRevenue}
              valueKey="revenue"
              label="Revenue"
              color="bg-blue-600"
              formatter={formatCurrency}
            />
          </SectionCard>

          <SectionCard
            title="Monthly Orders"
            description="Number of orders created each month."
          >
            <MonthlyBarChart
              items={analytics.monthlyOrders}
              valueKey="orderCount"
              label="Orders"
              color="bg-indigo-600"
              formatter={formatNumber}
            />
          </SectionCard>
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <SectionCard
            title="Listing Status Distribution"
            description="Breakdown of marketplace listings."
          >
            <StatusList
              items={analytics.listings.byStatus}
              total={listingStatusTotal}
            />
          </SectionCard>

          <SectionCard
            title="Order Status Distribution"
            description="Breakdown of customer order statuses."
          >
            <StatusList
              items={analytics.orders.byStatus}
              total={orderStatusTotal}
            />
          </SectionCard>
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <SectionCard
            title="Payment Statistics"
            description="Payment transaction status overview."
          >
            <div className="space-y-5">
              {paymentStats.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={19} className={item.color} />
                      <span className="text-sm font-medium text-gray-700">
                        {item.label}
                      </span>
                    </div>

                    <span className="text-sm font-bold text-gray-900">
                      {formatNumber(item.value)}
                    </span>
                  </div>
                );
              })}
            </div>
          </SectionCard>

          <SectionCard
            title="Seller Applications"
            description="Current seller application review status."
          >
            <div className="mb-6 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  Total Applications
                </p>
                <p className="mt-2 text-2xl font-extrabold text-gray-900">
                  {formatNumber(analytics.sellerApplications.total)}
                </p>
              </div>

              <div className="rounded-xl bg-yellow-50 p-4">
                <p className="text-sm text-yellow-700">Pending</p>
                <p className="mt-2 text-2xl font-extrabold text-yellow-800">
                  {formatNumber(analytics.sellerApplications.pending)}
                </p>
              </div>
            </div>

            {[
              {
                label: "Approved",
                value: analytics.sellerApplications.approved,
                color: "bg-green-500",
              },
              {
                label: "Rejected",
                value: analytics.sellerApplications.rejected,
                color: "bg-red-500",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="mb-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${item.color}`}
                  />
                  <span className="text-sm text-gray-600">
                    {item.label}
                  </span>
                </div>

                <span className="text-sm font-bold text-gray-900">
                  {formatNumber(item.value)}
                </span>
              </div>
            ))}

            <Link
              href="/admin/seller-applications"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Manage Seller Applications
              <ArrowLeft size={15} className="rotate-180" />
            </Link>
          </SectionCard>
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <SectionCard
            title="Popular Categories"
            description="Categories ranked by listing count."
          >
            {analytics.popularCategories.length === 0 ? (
              <p className="text-sm text-gray-500">
                No category data available.
              </p>
            ) : (
              <div className="space-y-4">
                {analytics.popularCategories.map((category, index) => (
                  <div
                    key={category.categoryId}
                    className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3 last:border-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-600">
                        {index + 1}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {category.categoryName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatNumber(category.totalViews)} views
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 text-sm font-bold text-gray-900">
                      {formatNumber(category.listingCount)} listings
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Monthly Seller Applications"
            description="Application submissions and their current statuses by month."
          >
            {analytics.monthlySellerApplications.length === 0 ? (
              <p className="text-sm text-gray-500">
                No monthly application data available.
              </p>
            ) : (
              <div className="space-y-4">
                {[...analytics.monthlySellerApplications]
                  .sort(
                    (a, b) => b.year - a.year || b.month - a.month
                  )
                  .map((item) => (
                    <div
                      key={`${item.year}-${item.month}`}
                      className="rounded-xl bg-gray-50 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-800">
                          {formatMonth(item.year, item.month)}
                        </span>

                        <span className="text-sm font-bold text-gray-900">
                          {formatNumber(item.applicationCount)} total
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs">
                        <span className="text-yellow-700">
                          Pending: {item.pendingCount}
                        </span>
                        <span className="text-green-700">
                          Approved: {item.approvedCount}
                        </span>
                        <span className="text-red-700">
                          Rejected: {item.rejectedCount}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </SectionCard>
        </div>

        <SectionCard
          title="Top Performing Sellers"
          description="Sellers ranked by revenue from paid orders."
        >
          {analytics.sellerPerformance.length === 0 ? (
            <p className="text-sm text-gray-500">
              No seller performance data available.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead>
                  <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Orders</th>
                    <th className="px-4 py-3">Revenue</th>
                  </tr>
                </thead>

                <tbody>
                  {analytics.sellerPerformance.map((seller, index) => (
                    <tr
                      key={seller.sellerId}
                      className="border-b border-gray-100 last:border-0"
                    >
                      <td className="px-4 py-4">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                          {index + 1}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-semibold text-gray-900">
                          {seller.sellerName}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {seller.sellerEmail}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-sm font-medium text-gray-700">
                        {formatNumber(seller.orderCount)}
                      </td>

                      <td className="px-4 py-4 text-sm font-bold text-green-700">
                        {formatCurrency(seller.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft size={16} />
            Back to Admin Dashboard
          </Link>

          <span className="text-xs text-gray-400">
            Reporting period: Last {analytics.reportingPeriod.months} months
          </span>
        </div>
      </div>
    </main>
  );
}