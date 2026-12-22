"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LoaderCircle,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import api from "@/lib/api";

export default function SellerApplicationPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [shopName, setShopName] = useState("");
  const [shopDescription, setShopDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [showNationalId, setShowNationalId] = useState(false);
  const [loading, setLoading] = useState(false);

  const user = session?.user as
    | {
        role?: string;
        sellerStatus?: string;
        isBlocked?: boolean;
      }
    | undefined;

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (user?.isBlocked || user?.role === "admin") {
      router.replace("/");
      return;
    }

    if (user?.sellerStatus === "approved") {
      router.replace("/seller");
    }
  }, [
    session,
    isPending,
    user?.role,
    user?.sellerStatus,
    user?.isBlocked,
    router,
  ]);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (shopDescription.trim().length < 20) {
      toast.error("Shop description must contain at least 20 characters.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/api/seller-applications", {
        shopName: shopName.trim(),
        shopDescription: shopDescription.trim(),
        phone: phone.trim(),
        address: address.trim(),
        nationalId: nationalId.trim(),
      });

      toast.success("Seller application submitted successfully!");

      router.replace("/seller");
      router.refresh();
    } catch (error: unknown) {
      const message =
        error &&
        typeof error === "object" &&
        "response" in error &&
        error.response &&
        typeof error.response === "object" &&
        "data" in error.response &&
        error.response.data &&
        typeof error.response.data === "object" &&
        "message" in error.response.data
          ? String(error.response.data.message)
          : "Unable to submit your application. Please try again.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (
    isPending ||
    !session ||
    user?.role === "admin" ||
    user?.isBlocked ||
    user?.sellerStatus === "approved"
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <LoaderCircle size={36} className="animate-spin text-pink-600" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fff7fa] px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/seller"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-pink-600"
        >
          <ArrowLeft size={18} />
          Back to Seller Dashboard
        </Link>

        <div className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm sm:p-9">
          <div className="mb-7">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
              <Store size={25} />
            </div>

            <h1 className="text-2xl font-extrabold text-gray-900">
              Seller Application
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Tell us about your shop. Our administration team will review
              your application before you can publish listings.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="shopName"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Shop Name
              </label>
              <input
                id="shopName"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={shopName}
                onChange={(event) => setShopName(event.target.value)}
                placeholder="Enter your shop name"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
              />
            </div>

            <div>
              <label
                htmlFor="shopDescription"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Shop Description
              </label>
              <textarea
                id="shopDescription"
                required
                minLength={20}
                maxLength={1000}
                rows={4}
                value={shopDescription}
                onChange={(event) => setShopDescription(event.target.value)}
                placeholder="Describe your shop and the products you plan to sell..."
                className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
              />
              <p className="mt-1 text-right text-xs text-gray-400">
                {shopDescription.length}/1000
              </p>
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Contact Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                required
                minLength={7}
                maxLength={20}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Enter your contact number"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
              />
            </div>

            <div>
              <label
                htmlFor="address"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Shop Address
              </label>
              <textarea
                id="address"
                required
                minLength={5}
                maxLength={250}
                rows={3}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Enter your shop or business address"
                className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
              />
            </div>

            <div>
              <label
                htmlFor="nationalId"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                National ID Number
              </label>

              <div className="relative">
                <input
                  id="nationalId"
                  type={showNationalId ? "text" : "password"}
                  required
                  minLength={5}
                  maxLength={30}
                  autoComplete="off"
                  value={nationalId}
                  onChange={(event) => setNationalId(event.target.value)}
                  placeholder="Enter your National ID number"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 pr-12 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
                />

                <button
                  type="button"
                  onClick={() => setShowNationalId((previous) => !previous)}
                  aria-label={
                    showNationalId ? "Hide National ID" : "Show National ID"
                  }
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-gray-500 transition hover:text-pink-600"
                >
                  {showNationalId ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Your National ID is collected for application verification
                and is not displayed in the admin application list.
              </p>
            </div>

            <div className="rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-800">
              Your application will remain pending until an administrator
              reviews it. You cannot publish listings before approval.
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-pink-600 px-5 py-3 font-semibold text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <LoaderCircle size={18} className="animate-spin" />
              )}
              {loading ? "Submitting Application..." : "Submit Application"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}