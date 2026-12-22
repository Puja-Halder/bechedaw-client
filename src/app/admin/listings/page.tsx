"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Package,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import api from "@/lib/api";
import type {
  Listing,
  ListingStatus,
} from "@/types/listing";

type StatusFilter = "all" | ListingStatus;

interface AdminListingsResponse {
  success: boolean;
  message: string;
  data: Listing[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const filters: StatusFilter[] = [
  "all",
  "pending",
  "approved",
  "rejected",
  "sold",
  "inactive",
];

export default function AdminListingsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [listings, setListings] = useState<Listing[]>([]);
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [rejectionReasons, setRejectionReasons] = useState<
    Record<string, string>
  >({});

  const user = session?.user as
    | { role?: string; isBlocked?: boolean }
    | undefined;

  const fetchListings = useCallback(async () => {
    setLoading(true);

    try {
      const response = await api.get<AdminListingsResponse>(
        "/api/admin/listings",
        {
          params: {
            ...(status !== "all" ? { status } : {}),
            page,
            limit: 10,
          },
        }
      );

      setListings(response.data.data);
      setTotal(response.data.pagination.total);
      setTotalPages(
        Math.max(1, response.data.pagination.totalPages)
      );
    } catch (error) {
      console.error("Failed to load admin listings:", error);
      toast.error("Failed to load product listings.");
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => {
    if (isPending || !session || user?.role !== "admin" || user?.isBlocked) {
      return;
    }

    fetchListings();
  }, [
    isPending,
    session,
    user?.role,
    user?.isBlocked,
    fetchListings,
  ]);

  const handleReview = async (
    listingId: string,
    reviewStatus: "approved" | "rejected"
  ) => {
    const reason = rejectionReasons[listingId] || "";

    if (reviewStatus === "rejected" && !reason.trim()) {
      toast.error("Please provide a reason for rejection.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${reviewStatus} this listing?`
    );

    if (!confirmed) return;

    setActionId(listingId);

    try {
      await api.patch(`/api/admin/listings/${listingId}`, {
        status: reviewStatus,
        rejectionReason: reason,
      });

      toast.success(
        reviewStatus === "approved"
          ? "Listing approved successfully."
          : "Listing rejected successfully."
      );

      setRejectionReasons((previous) => {
        const updated = { ...previous };
        delete updated[listingId];
        return updated;
      });

      await fetchListings();
    } catch (error) {
      console.error("Failed to review listing:", error);
      toast.error("Failed to review listing.");
    } finally {
      setActionId(null);
    }
  };

  if (
    isPending ||
    !session ||
    user?.role !== "admin" ||
    user?.isBlocked
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <LoaderCircle className="animate-spin text-blue-600" size={36} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <Link
            href="/admin"
            className="flex items-center gap-2 font-semibold text-gray-700 transition hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <span className="text-xl font-extrabold text-[#102A56]">
            Beche<span className="text-blue-600">daw</span>
            <span className="ml-2 text-sm font-semibold text-gray-500">
              Admin
            </span>
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
              <Package size={18} />
              Marketplace Management
            </div>

            <h1 className="text-3xl font-extrabold text-gray-900">
              Listing Management
            </h1>

            <p className="mt-2 text-gray-600">
              Review submitted products and manage marketplace listings.
            </p>
          </div>

          <button
            onClick={fetchListings}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => {
                setStatus(filter);
                setPage(1);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
                status === filter
                  ? "bg-blue-600 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {filter === "all" ? "All Listings" : filter}
            </button>
          ))}
        </div>

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">
            Total {status === "all" ? "listings" : `${status} listings`}
          </p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{total}</p>
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <LoaderCircle
              size={36}
              className="animate-spin text-blue-600"
            />
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <Package size={42} className="mx-auto text-gray-300" />

            <h2 className="mt-4 text-lg font-bold text-gray-800">
              No listings found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              There are no {status === "all" ? "" : `${status} `}
              listings to display.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {listings.map((listing) => (
              <article
                key={listing._id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {listing.title}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Submitted{" "}
                      {new Date(listing.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      listing.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : listing.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : listing.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {listing.status}
                  </span>
                </div>

                <div className="mt-5 grid gap-5 md:grid-cols-[180px_1fr]">
                  <div className="overflow-hidden rounded-xl bg-gray-100">
                    {listing.images?.[0] ? (
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="h-44 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-44 items-center justify-center text-gray-400">
                        <Package size={40} />
                      </div>
                    )}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <h3 className="mb-3 text-sm font-bold text-gray-800">
                        Product Information
                      </h3>

                      <div className="space-y-2 text-sm text-gray-600">
                        <p>
                          <span className="font-semibold text-gray-800">
                            Price:
                          </span>{" "}
                          ৳{listing.price.toLocaleString()}
                        </p>

                        {listing.originalPrice !== undefined && (
                          <p>
                            <span className="font-semibold text-gray-800">
                              Original Price:
                            </span>{" "}
                            ৳{listing.originalPrice.toLocaleString()}
                          </p>
                        )}

                        <p>
                          <span className="font-semibold text-gray-800">
                            Category:
                          </span>{" "}
                          {listing.category?.name || "Not available"}
                        </p>

                        <p>
                          <span className="font-semibold text-gray-800">
                            Condition:
                          </span>{" "}
                          <span className="capitalize">
                            {listing.condition}
                          </span>
                        </p>

                        <p>
                          <span className="font-semibold text-gray-800">
                            Views:
                          </span>{" "}
                          {listing.views}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-3 text-sm font-bold text-gray-800">
                        Seller Information
                      </h3>

                      <div className="space-y-2 text-sm text-gray-600">
                        <p>
                          <span className="font-semibold text-gray-800">
                            Name:
                          </span>{" "}
                          {listing.seller?.name || "Not available"}
                        </p>

                        <p>
                          <span className="font-semibold text-gray-800">
                            Location:
                          </span>{" "}
                          {listing.location?.area},{" "}
                          {listing.location?.district},{" "}
                          {listing.location?.division}
                        </p>

                        <p>
                          <span className="font-semibold text-gray-800">
                            Featured:
                          </span>{" "}
                          {listing.isFeatured ? "Yes" : "No"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-gray-100 pt-5">
                  <h3 className="mb-2 text-sm font-bold text-gray-800">
                    Product Description
                  </h3>

                  <p className="whitespace-pre-line text-sm leading-6 text-gray-600">
                    {listing.description}
                  </p>
                </div>

                {listing.status === "pending" && (
                  <div className="mt-6 border-t border-gray-100 pt-5">
                    <label
                      htmlFor={`reason-${listing._id}`}
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Rejection Reason
                    </label>

                    <textarea
                      id={`reason-${listing._id}`}
                      value={rejectionReasons[listing._id] || ""}
                      onChange={(event) =>
                        setRejectionReasons((previous) => ({
                          ...previous,
                          [listing._id]: event.target.value,
                        }))
                      }
                      rows={3}
                      maxLength={500}
                      placeholder="Explain why this listing should be rejected..."
                      className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {(rejectionReasons[listing._id] || "").length}/500
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        onClick={() =>
                          handleReview(listing._id, "approved")
                        }
                        disabled={actionId !== null}
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {actionId === listing._id ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <CheckCircle size={17} />
                        )}
                        Approve
                      </button>

                      <button
                        onClick={() =>
                          handleReview(listing._id, "rejected")
                        }
                        disabled={actionId !== null}
                        className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {actionId === listing._id ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <XCircle size={17} />
                        )}
                        Reject
                      </button>
                    </div>
                  </div>
                )}

                {listing.rejectionReason && (
                  <div className="mt-5 rounded-lg bg-red-50 p-4">
                    <p className="text-sm font-semibold text-red-800">
                      Rejection Reason
                    </p>

                    <p className="mt-1 text-sm text-red-700">
                      {listing.rejectionReason}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setPage((previous) => previous - 1)}
                disabled={page <= 1}
                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                onClick={() => setPage((previous) => previous + 1)}
                disabled={page >= totalPages}
                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}