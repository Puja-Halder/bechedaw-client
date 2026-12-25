"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  Star,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import {
  getAdminReviews,
  moderateReview,
} from "@/services/review.service";

import type {
  AdminReview,
  ReviewStatus,
} from "@/types/review";

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export default function AdminReviewsPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name?: string;
        role?: string;
        isBlocked?: boolean;
      }
    | undefined;

  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [filter, setFilter] = useState<ReviewStatus | "all">("pending");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");

  const loadReviews = useCallback(async () => {
    setLoading(true);

    try {
      const data = await getAdminReviews(
        filter === "all" ? undefined : filter
      );

      setReviews(data);
    } catch {
      toast.error("Could not load reviews.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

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
    }
  }, [session, isPending, user?.role, user?.isBlocked, router]);

  useEffect(() => {
    if (!isPending && user?.role === "admin" && !user.isBlocked) {
      void loadReviews();
    }
  }, [isPending, user?.role, user?.isBlocked, loadReviews]);

  const handleModeration = async (
    reviewId: string,
    status: "approved" | "rejected"
  ) => {
    setProcessingId(reviewId);

    try {
      await moderateReview(reviewId, status);

      toast.success(
        status === "approved"
          ? "Review approved successfully."
          : "Review rejected successfully."
      );

      await loadReviews();
    } catch {
      toast.error("Could not update review status.");
    } finally {
      setProcessingId("");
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
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <Link href="/" className="text-2xl font-extrabold text-[#102A56]">
            Beche<span className="text-blue-600">daw</span>
            <span className="ml-2 text-sm font-semibold text-gray-500">
              Admin
            </span>
          </Link>

          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-600">
            <Star size={18} />
            Review Moderation
          </div>

          <h1 className="text-3xl font-extrabold text-gray-900">
            Reviews & Ratings
          </h1>

          <p className="mt-2 text-gray-600">
            Review buyer feedback and manage published product reviews.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          {(
            ["pending", "approved", "rejected", "all"] as const
          ).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold capitalize transition ${
                filter === status
                  ? "bg-blue-600 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {status === "all" ? "All Reviews" : status}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-gray-500">
            Loading reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
            <Clock className="mx-auto text-gray-300" size={40} />

            <h2 className="mt-4 text-lg font-bold text-gray-800">
              No reviews found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              There are no reviews in this category.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {reviews.map((review) => (
              <article
                key={review._id}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-5 md:flex-row">
                  {review.listingImage ? (
                    <img
                      src={review.listingImage}
                      alt={review.listingTitle}
                      className="h-24 w-24 rounded-xl bg-gray-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-gray-100 text-xs text-gray-400">
                      No image
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-bold text-[#102A56]">
                          {review.listingTitle}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                          By {review.buyerName}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Order: {review.orderNumber}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                          review.status === "approved"
                            ? "bg-green-100 text-green-700"
                            : review.status === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {review.status}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={17}
                          className={
                            star <= review.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }
                        />
                      ))}

                      <span className="ml-2 text-xs text-gray-500">
                        {review.rating}/5
                      </span>
                    </div>

                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-gray-600">
                      {review.comment}
                    </p>

                    <p className="mt-3 text-xs text-gray-400">
                      Submitted {formatDate(review.createdAt)}
                    </p>

                    {review.status !== "approved" && (
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          onClick={() =>
                            handleModeration(review._id, "approved")
                          }
                          disabled={processingId === review._id}
                          className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
                        >
                          <CheckCircle size={16} />
                          Approve
                        </button>

                        <button
                          onClick={() =>
                            handleModeration(review._id, "rejected")
                          }
                          disabled={processingId === review._id}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <XCircle size={16} />
                          Reject
                        </button>
                      </div>
                    )}

                    {review.status === "approved" && (
                      <div className="mt-5">
                        <button
                          onClick={() =>
                            handleModeration(review._id, "rejected")
                          }
                          disabled={processingId === review._id}
                          className="rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          Remove from public reviews
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}