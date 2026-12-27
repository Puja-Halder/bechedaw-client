
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ClipboardList,
  Heart,
  LoaderCircle,
  Package,
  ShoppingBag,
  Store,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { authClient } from "@/lib/auth-client";
import { useWishlist } from "@/context/WishlistContext";
import { getBuyerOrders } from "@/services/order.service";
import type { MarketplaceOrder } from "@/types/order";

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const getErrorMessage = (error: unknown) => {
  if (
    error &&
    typeof error === "object" &&
    "response" in error &&
    error.response &&
    typeof error.response === "object" &&
    "data" in error.response &&
    error.response.data &&
    typeof error.response.data === "object" &&
    "message" in error.response.data
  ) {
    return String(error.response.data.message);
  }

  return "Unable to load dashboard information.";
};

const getStatusStyle = (status: string) => {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-blue-100 text-blue-700",
    processing: "bg-purple-100 text-purple-700",
    shipped: "bg-indigo-100 text-indigo-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-700";
};

export default function UserDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { wishlist } = useWishlist();

  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getBuyerOrders();
      setOrders(data);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
      return;
    }

    if (!isPending && session) {
      loadDashboard();
    }
  }, [isPending, session, router, loadDashboard]);

  if (isPending || !session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <LoaderCircle className="h-9 w-9 animate-spin text-blue-600" />
      </main>
    );
  }

  const user = session.user as {
    name?: string;
    email?: string;
    role?: string;
  };

  const totalSpent = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((total, order) => total + order.totalAmount, 0);

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "delivered"
  ).length;

  const inProgressOrders = orders.filter((order) =>
    ["confirmed", "processing", "shipped"].includes(order.orderStatus)
  ).length;

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-blue-600">
              <ShoppingBag size={18} />
              Buyer Account
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-[#102A56]">
              My Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Welcome back, {user.name || "Buyer"}! Manage your marketplace
              activity from here.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Orders
              </p>
              <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                <Package size={21} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-gray-900">
              {loading ? "..." : orders.length}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              All your purchases
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Spent
              </p>
              <div className="rounded-lg bg-green-50 p-3 text-green-600">
                <TrendingUp size={21} />
              </div>
            </div>

            <p className="mt-4 text-2xl font-bold text-gray-900">
              {loading ? "..." : formatPrice(totalSpent)}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Successfully paid orders
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                In Progress
              </p>
              <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                <ShoppingBag size={21} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-gray-900">
              {loading ? "..." : inProgressOrders}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Confirmed, processing and shipped
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Delivered
              </p>
              <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
                <ClipboardList size={21} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-gray-900">
              {loading ? "..." : deliveredOrders}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Successfully delivered orders
            </p>
          </div>
        </div>

        <div className="mb-8 grid gap-5 md:grid-cols-3">
          <Link
            href="/orders"
            className="group flex items-center justify-between rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Package size={23} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  My Orders
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Track your purchases
                </p>
              </div>
            </div>

            <ArrowRight
              size={20}
              className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
            />
          </Link>

          <Link
            href="/wishlist"
            className="group flex items-center justify-between rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-pink-200 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-pink-50 p-3 text-pink-600">
                <Heart size={23} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  My Wishlist
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {wishlist.length} saved items
                </p>
              </div>
            </div>

            <ArrowRight
              size={20}
              className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-pink-600"
            />
          </Link>

          <Link
            href="/seller/apply"
            className="group flex items-center justify-between rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-green-200 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Store size={23} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Become a Seller
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Start selling on Bechedaw
                </p>
              </div>
            </div>

            <ArrowRight
              size={20}
              className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-green-600"
            />
          </Link>
        </div>

        <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Recent Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your latest marketplace purchases
              </p>
            </div>

            <Link
              href="/orders"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              View all orders
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="flex min-h-48 items-center justify-center">
              <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <Package className="mx-auto h-12 w-12 text-gray-300" />

              <h3 className="mt-4 font-bold text-gray-900">
                No purchases yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Explore the marketplace and find something you love.
              </p>

              <Link
                href="/products"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Browse Products
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-xs text-gray-400">
                      Order number
                    </p>

                    <p className="mt-1 font-bold text-gray-900">
                      {order.orderNumber}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>

                    <span className="font-bold text-gray-900">
                      {formatPrice(order.totalAmount)}
                    </span>

                    <Link
                      href="/orders"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      Details
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="mt-8 rounded-xl bg-[#102A56] p-6 text-white sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold">
                Discover more on Bechedaw
              </h2>

              <p className="mt-2 text-sm leading-6 text-blue-100">
                Explore products, discover great deals and give pre-loved
                products a new home.
              </p>
            </div>

            <Link
              href="/products"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-[#102A56] transition hover:bg-blue-50"
            >
              Explore Marketplace
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
