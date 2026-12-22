"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Clock,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  ShieldCheck,
  Store,
  FileText,
  Package,
  RefreshCw,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { authClient } from "@/lib/auth-client";
import api from "@/lib/api";
import type {
  Listing,
  ListingsApiResponse,
  ListingStatus,
} from "@/types/listing";

const statusStyles: Record<ListingStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
  sold: "bg-blue-50 text-blue-700",
  inactive: "bg-gray-100 text-gray-600",
};

const statusLabels: Record<ListingStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  sold: "Sold",
  inactive: "Inactive",
};

const conditionLabels: Record<string, string> = {
  new: "Brand new",
  "like-new": "Like new",
  good: "Good",
  fair: "Fair",
};

const formatPrice = (price: number) =>
  `৳${price.toLocaleString("en-BD")}`;

export default function SellerDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = user?.role;
  const sellerStatus = user?.sellerStatus;
  const isBlocked = user?.isBlocked;

  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoadingListings, setIsLoadingListings] = useState(false);

  const fetchSellerListings = async () => {
    setIsLoadingListings(true);

    try {
      const response = await api.get<ListingsApiResponse>(
        "/api/listings/my-listings"
      );

      setListings(response.data.data);
    } catch {
      toast.error("Unable to load your listings.");
    } finally {
      setIsLoadingListings(false);
    }
  };

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/");
    }

    if (!isPending && session && role !== "seller") {
      router.replace("/");
    }
  }, [isPending, session, role, router]);

  useEffect(() => {
    if (
      !isPending &&
      session &&
      role === "seller" &&
      sellerStatus === "approved" &&
      !isBlocked
    ) {
      fetchSellerListings();
    }
  }, [isPending, session, role, sellerStatus, isBlocked]);

  const handleLogout = async () => {
    try {
      await authClient.signOut();

      toast.success("Logged out successfully.");
      router.replace("/");
      router.refresh();
    } catch {
      toast.error("Unable to log out. Please try again.");
    }
  };

  if (isPending || !session || role !== "seller") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-4 text-sm text-gray-500">
            Loading seller dashboard...
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
              <Store size={17} />
              Seller Portal
            </div>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Welcome, {user?.name || "Seller"}
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your marketplace selling activities.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
          >
            <LogOut size={17} />
            Log out
          </button>
        </div>

        {isBlocked ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle size={24} />
              <h2 className="text-lg font-bold">Account restricted</h2>
            </div>

            <p className="mt-3 text-sm leading-6 text-red-700">
              Your account has been blocked by the administrator. You cannot
              access seller activities. Please contact the administrator for
              assistance.
            </p>
          </div>
        ) : sellerStatus !== "approved" ? (
          <div className="rounded-xl border border-amber-200 bg-white p-8 shadow-sm">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <Clock size={28} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Seller approval pending
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-600">
              Your seller account has been created successfully. Complete your
              seller application so an administrator can review your shop
              information and approve your account.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
              <Clock size={16} />
              Awaiting approval
            </div>

            <div className="mt-6">
              <Link
                href="/seller/apply"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <FileText size={18} />
                Complete Seller Application
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8 rounded-xl bg-blue-600 p-7 text-white shadow-sm">
              <div className="flex items-center gap-3">
                <ShieldCheck size={28} />
                <div>
                  <h2 className="text-xl font-bold">
                    Your seller account is approved!
                  </h2>
                  <p className="mt-1 text-sm text-blue-100">
                    You can now publish products on Bechedaw.
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-10 grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <PlusCircle size={25} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  Create a listing
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Add a product with its photos, price, condition, category,
                  and location.
                </p>

                <Link
                  href="/seller/listings/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <PlusCircle size={17} />
                  Create listing
                </Link>
              </div>

              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                  <LayoutDashboard size={25} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  Seller account
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Your seller account is active. Listings will be reviewed by
                  an administrator before appearing publicly.
                </p>

                <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
                  <ShieldCheck size={16} />
                  Approved seller
                </div>
              </div>
            </div>

            <section>
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
                    <Package size={24} />
                    My Listings
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    View and track all your submitted products.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fetchSellerListings}
                  disabled={isLoadingListings}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={isLoadingListings ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              {isLoadingListings ? (
                <div className="rounded-xl border border-gray-100 bg-white py-16 text-center">
                  <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                  <p className="mt-4 text-sm text-gray-500">
                    Loading your listings...
                  </p>
                </div>
              ) : listings.length === 0 ? (
                <div className="rounded-xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
                  <Package
                    size={42}
                    className="mx-auto text-gray-300"
                  />
                  <h3 className="mt-4 text-lg font-bold text-gray-900">
                    No listings yet
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    You haven't submitted any products yet.
                  </p>
                  <Link
                    href="/seller/listings/new"
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    <PlusCircle size={17} />
                    Add your first product
                  </Link>
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {listings.map((listing) => (
                    <article
                      key={listing._id}
                      className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
                    >
                      <div className="relative h-52 bg-gray-100">
                        {listing.images?.[0] ? (
                          <img
                            src={listing.images[0]}
                            alt={listing.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-gray-400">
                            <Package size={40} />
                          </div>
                        )}

                        <span
                          className={`absolute right-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[listing.status]}`}
                        >
                          {statusLabels[listing.status]}
                        </span>
                      </div>

                      <div className="p-5">
                        <h3 className="line-clamp-1 text-lg font-bold text-gray-900">
                          {listing.title}
                        </h3>

                        <p className="mt-2 text-xl font-bold text-blue-600">
                          {formatPrice(listing.price)}
                        </p>

                        {listing.originalPrice &&
                          listing.originalPrice > listing.price && (
                            <p className="mt-1 text-sm text-gray-400 line-through">
                              {formatPrice(listing.originalPrice)}
                            </p>
                          )}

                        <div className="mt-4 space-y-2 text-sm text-gray-500">
                          <p>
                            Category:{" "}
                            <span className="font-medium text-gray-700">
                              {listing.category?.name || "Uncategorized"}
                            </span>
                          </p>

                          <p>
                            Condition:{" "}
                            <span className="font-medium text-gray-700">
                              {conditionLabels[listing.condition] ||
                                listing.condition}
                            </span>
                          </p>

                          <p>
                            Location:{" "}
                            <span className="font-medium text-gray-700">
                              {listing.location?.district},{" "}
                              {listing.location?.division}
                            </span>
                          </p>

                          <p>
                            Submitted:{" "}
                            <span className="font-medium text-gray-700">
                              {new Date(listing.createdAt).toLocaleDateString(
                                "en-BD"
                              )}
                            </span>
                          </p>
                        </div>

                        {listing.status === "rejected" &&
                          listing.rejectionReason && (
                            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                              <strong>Rejection reason:</strong>{" "}
                              {listing.rejectionReason}
                            </div>
                          )}

                        <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[listing.status]}`}
                          >
                            {statusLabels[listing.status]}
                          </span>

                          <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                            <Eye size={14} />
                            {listing.views || 0} views
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}