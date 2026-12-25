
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  LoaderCircle,
  Package,
  RefreshCw,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { authClient } from "@/lib/auth-client";
import {
  confirmOrderDelivery,
  getBuyerOrders,
} from "@/services/order.service";
import type {
  MarketplaceOrder,
  OrderStatus,
} from "@/types/order";

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const getStatusStyle = (status: OrderStatus) => {
  const styles: Record<OrderStatus, string> = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-blue-100 text-blue-700",
    processing: "bg-purple-100 text-purple-700",
    shipped: "bg-indigo-100 text-indigo-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return styles[status];
};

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

  return "Something went wrong. Please try again.";
};

export default function BuyerOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(
    null
  );

  const loadOrders = useCallback(async () => {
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
      loadOrders();
    }
  }, [isPending, session, router, loadOrders]);

  const handleConfirmDelivery = async (orderId: string) => {
    try {
      setConfirmingOrderId(orderId);

      const updatedOrder = await confirmOrderDelivery(orderId);

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId ? updatedOrder : order
        )
      );

      toast.success(
        "Delivery confirmed! You can now review your purchased products."
      );
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      setConfirmingOrderId(null);
    }
  };

  if (isPending || !session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <LoaderCircle className="h-9 w-9 animate-spin text-blue-600" />
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 lg:px-8">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Marketplace
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
              <Package size={18} />
              Buyer Account
            </div>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              My Orders
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Track your purchases and confirm delivery when your products
              arrive.
            </p>
          </div>

          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh orders
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center rounded-xl border border-gray-100 bg-white">
            <div className="text-center">
              <LoaderCircle className="mx-auto h-9 w-9 animate-spin text-blue-600" />
              <p className="mt-4 text-sm text-gray-500">
                Loading your orders...
              </p>
            </div>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <Package size={30} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              No orders yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              Your purchases will appear here after you place an order.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Explore products
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Total orders</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {orders.length}
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">In progress</p>
                <p className="mt-2 text-2xl font-bold text-indigo-600">
                  {
                    orders.filter((order) =>
                      ["confirmed", "processing", "shipped"].includes(
                        order.orderStatus
                      )
                    ).length
                  }
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Delivered</p>
                <p className="mt-2 text-2xl font-bold text-green-600">
                  {
                    orders.filter(
                      (order) => order.orderStatus === "delivered"
                    ).length
                  }
                </p>
              </div>
            </div>

            {orders.map((order) => {
              const seller =
                typeof order.seller === "string" ? null : order.seller;

              const canConfirmDelivery =
                order.paymentStatus === "paid" &&
                order.orderStatus === "shipped";

              return (
                <div
                  key={order._id}
                  className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                        Order number
                      </p>

                      <h2 className="mt-1 font-bold text-gray-900">
                        {order.orderNumber}
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">
                        Ordered on {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                          order.paymentStatus === "paid"
                            ? "bg-green-100 text-green-700"
                            : order.paymentStatus === "failed"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        Payment: {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-6 p-5 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                      <h3 className="mb-4 text-sm font-bold text-gray-900">
                        Purchased products
                      </h3>

                      <div className="space-y-4">
                        {order.items.map((item, index) => {
                          const listingId =
                            typeof item.listing === "string"
                              ? item.listing
                              : item.listing._id;

                          return (
                            <div
                              key={`${order._id}-${index}`}
                              className="flex gap-4"
                            >
                              <img
                                src={item.image}
                                alt={item.title}
                                className="h-20 w-20 rounded-lg border border-gray-100 object-cover"
                              />

                              <div className="min-w-0 flex-1">
                                <h4 className="font-semibold text-gray-900">
                                  {item.title}
                                </h4>

                                <p className="mt-1 text-sm text-gray-500">
                                  Quantity: {item.quantity}
                                </p>

                                <p className="mt-1 text-sm font-semibold text-blue-600">
                                  {formatPrice(item.price)} each
                                </p>

                                {order.paymentStatus === "paid" &&
                                  order.orderStatus === "delivered" && (
                                    <Link
                                      href={`/products/${listingId}`}
                                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
                                    >
                                      <Star size={15} />
                                      View product and write a review
                                    </Link>
                                  )}
                              </div>

                              <p className="text-sm font-bold text-gray-900">
                                {formatPrice(item.price * item.quantity)}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-5 border-t border-gray-100 pt-4">
                        <div className="flex justify-between text-sm text-gray-500">
                          <span>Subtotal</span>
                          <span>{formatPrice(order.subtotal)}</span>
                        </div>

                        <div className="mt-2 flex justify-between text-sm text-gray-500">
                          <span>Delivery charge</span>
                          <span>{formatPrice(order.deliveryCharge)}</span>
                        </div>

                        <div className="mt-3 flex justify-between border-t border-gray-100 pt-3">
                          <span className="font-bold text-gray-900">
                            Total amount
                          </span>

                          <span className="text-lg font-bold text-blue-600">
                            {formatPrice(order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-5">
                      <div className="rounded-lg bg-gray-50 p-4">
                        <h3 className="mb-3 text-sm font-bold text-gray-900">
                          Seller information
                        </h3>

                        <p className="text-sm font-semibold text-gray-800">
                          {seller?.name || "Bechedaw Seller"}
                        </p>
                      </div>

                      <div className="rounded-lg bg-gray-50 p-4">
                        <h3 className="mb-3 text-sm font-bold text-gray-900">
                          Delivery address
                        </h3>

                        <p className="text-sm font-semibold text-gray-800">
                          {order.shippingAddress.name}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {order.shippingAddress.phone}
                        </p>

                        <p className="mt-2 text-sm leading-6 text-gray-600">
                          {order.shippingAddress.address},{" "}
                          {order.shippingAddress.area},{" "}
                          {order.shippingAddress.district},{" "}
                          {order.shippingAddress.division}
                        </p>
                      </div>

                      <div className="rounded-lg border border-gray-100 p-4">
                        <h3 className="mb-3 text-sm font-bold text-gray-900">
                          Delivery status
                        </h3>

                        {canConfirmDelivery ? (
                          <div>
                            <p className="mb-4 flex items-start gap-2 text-sm leading-6 text-indigo-700">
                              <Truck
                                size={18}
                                className="mt-0.5 shrink-0"
                              />
                              Your order has been shipped. Confirm when you
                              have received all products.
                            </p>

                            <button
                              type="button"
                              disabled={
                                confirmingOrderId === order._id
                              }
                              onClick={() =>
                                handleConfirmDelivery(order._id)
                              }
                              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {confirmingOrderId === order._id ? (
                                <LoaderCircle
                                  size={18}
                                  className="animate-spin"
                                />
                              ) : (
                                <CheckCircle size={18} />
                              )}
                              Confirm Delivery
                            </button>
                          </div>
                        ) : order.orderStatus === "delivered" &&
                          order.paymentStatus === "paid" ? (
                          <p className="flex items-start gap-2 text-sm leading-6 text-green-700">
                            <CheckCircle
                              size={18}
                              className="mt-0.5 shrink-0"
                            />
                            Delivery confirmed. You can now review your
                            purchased products.
                          </p>
                        ) : order.orderStatus === "shipped" ? (
                          <p className="flex items-start gap-2 text-sm leading-6 text-amber-700">
                            <Clock
                              size={18}
                              className="mt-0.5 shrink-0"
                            />
                            Payment must be completed before delivery
                            confirmation.
                          </p>
                        ) : order.orderStatus === "cancelled" ? (
                          <p className="text-sm text-red-600">
                            This order has been cancelled.
                          </p>
                        ) : order.paymentStatus !== "paid" ? (
                          <p className="flex items-start gap-2 text-sm leading-6 text-amber-700">
                            <Clock
                              size={18}
                              className="mt-0.5 shrink-0"
                            />
                            Waiting for successful payment.
                          </p>
                        ) : (
                          <p className="flex items-start gap-2 text-sm leading-6 text-gray-600">
                            <Package
                              size={18}
                              className="mt-0.5 shrink-0"
                            />
                            Waiting for the seller to process and ship
                            your order.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
