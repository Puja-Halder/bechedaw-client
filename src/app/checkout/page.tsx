"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useCart } from "@/context/CartContext";
import api from "@/lib/api";

interface ShippingAddress {
  name: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  address: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal } = useCart();

  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    name: "",
    phone: "",
    division: "",
    district: "",
    area: "",
    address: "",
  });

  const [loading, setLoading] = useState(false);

  const formatPrice = (price: number) =>
    `৳${price.toLocaleString("en-BD")}`;

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setShippingAddress((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCheckout = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      const orderResponse = await api.post("/api/orders", {
        items: items.map((item) => ({
          listingId: item.id,
          quantity: item.quantity,
        })),
        shippingAddress,
      });

      const orderIds = orderResponse.data?.data?.orderIds;

      if (!Array.isArray(orderIds) || orderIds.length === 0) {
        throw new Error("Order creation failed. Please try again.");
      }

      const paymentResponse = await api.post("/api/payments/initiate", {
        orderIds,
      });

      const gatewayUrl = paymentResponse.data?.data?.gatewayUrl;

      if (!gatewayUrl) {
        throw new Error("Payment gateway URL was not received.");
      }

      window.location.assign(gatewayUrl);
    } catch (error: unknown) {
      const response = (
        error as {
          response?: {
            status?: number;
            data?: { message?: string };
          };
          message?: string;
        }
      );

      if (response.response?.status === 401) {
        toast.error("Please log in to continue checkout.");
        router.push("/login");
        return;
      }

      toast.error(
        response.response?.data?.message ||
          response.message ||
          "Checkout failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <main className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4">
          <div className="text-center">
            <ShoppingBag className="mx-auto text-slate-300" size={50} />
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
              Your cart is empty
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Add products before proceeding to checkout.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-700"
            >
              Explore Products
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/cart"
            className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to cart
          </Link>

          <h1 className="mb-2 text-3xl font-extrabold text-slate-900">
            Checkout
          </h1>
          <p className="mb-8 text-sm text-slate-500">
            Enter your delivery information to place your order.
          </p>

          <form
            onSubmit={handleCheckout}
            className="grid gap-8 lg:grid-cols-[1fr_360px]"
          >
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="mb-6 text-xl font-extrabold text-slate-900">
                Delivery Information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={shippingAddress.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={shippingAddress.phone}
                    onChange={handleChange}
                    placeholder="01XXXXXXXXX"
                    pattern="01[3-9][0-9]{8}"
                    title="Enter a valid Bangladeshi mobile number."
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Division
                  </label>
                  <input
                    type="text"
                    name="division"
                    value={shippingAddress.division}
                    onChange={handleChange}
                    placeholder="e.g. Khulna"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    District
                  </label>
                  <input
                    type="text"
                    name="district"
                    value={shippingAddress.district}
                    onChange={handleChange}
                    placeholder="Enter district"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Area / Upazila
                  </label>
                  <input
                    type="text"
                    name="area"
                    value={shippingAddress.area}
                    onChange={handleChange}
                    placeholder="Enter area or upazila"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Detailed Address
                  </label>
                  <textarea
                    name="address"
                    value={shippingAddress.address}
                    onChange={handleChange}
                    placeholder="House number, road, landmark and other delivery details"
                    rows={4}
                    required
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </section>

            <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-extrabold text-slate-900">
                Order Summary
              </h2>

              <div className="mt-5 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <span className="min-w-0 text-slate-600">
                      {item.title} × {item.quantity}
                    </span>
                    <span className="shrink-0 font-semibold text-slate-900">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-5">
                <div className="flex justify-between font-extrabold text-slate-900">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle className="animate-spin" size={18} />
                    Processing...
                  </>
                ) : (
                  <>
                    Continue to Payment
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
                <ShieldCheck size={16} className="text-green-600" />
                Secure payment through SSLCommerz
              </div>
            </aside>
          </form>
        </div>
      </main>

      <Footer />
    </>
  );
}