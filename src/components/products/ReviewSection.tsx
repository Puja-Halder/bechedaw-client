"use client";

import { useCallback, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import {
  getListingReviews,
  getReviewEligibility,
  submitReview,
} from "@/services/review.service";

import type {
  ReviewEligibleOrder,
  ReviewSummary,
} from "@/types/review";

type ReviewSectionProps = {
  listingId: string;
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

function RatingStars({
  rating,
  size = 18,
}: {
  rating: number;
  size?: number;
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= Math.round(rating)
              ? "fill-yellow-400 text-yellow-400"
              : "text-gray-300"
          }
        />
      ))}
    </div>
  );
}

export default function ReviewSection({
  listingId,
}: ReviewSectionProps) {
  const { data: session, isPending: sessionPending } =
    authClient.useSession();

  const [summary, setSummary] = useState<ReviewSummary>({
    reviews: [],
    averageRating: 0,
    totalReviews: 0,
  });

  const [eligibleOrders, setEligibleOrders] = useState<
    ReviewEligibleOrder[]
  >([]);

  const [selectedOrder, setSelectedOrder] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    try {
      const result = await getListingReviews(listingId);
      setSummary(result);
    } catch {
      toast.error("Could not load product reviews.");
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  const loadEligibility = useCallback(async () => {
    if (!session) {
      setEligibleOrders([]);
      return;
    }

    try {
      const result = await getReviewEligibility(listingId);

      setEligibleOrders(result.orders);

      if (result.orders.length > 0) {
        setSelectedOrder(result.orders[0]._id);
      } else {
        setSelectedOrder("");
      }
    } catch {
      setEligibleOrders([]);
    }
  }, [listingId, session]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (!sessionPending) {
      void loadEligibility();
    }
  }, [sessionPending, loadEligibility]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedOrder) {
      toast.error("You are not eligible to review this product.");
      return;
    }

    if (comment.trim().length < 5) {
      toast.error("Your review must contain at least 5 characters.");
      return;
    }

    setSubmitting(true);

    try {
      await submitReview({
        orderId: selectedOrder,
        listingId,
        rating,
        comment: comment.trim(),
      });

      toast.success("Your review has been submitted for approval.");

      setComment("");
      setRating(5);

      await loadEligibility();
    } catch (error: unknown) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof error.response === "object" &&
        error.response !== null &&
        "data" in error.response &&
        typeof error.response.data === "object" &&
        error.response.data !== null &&
        "message" in error.response.data
          ? String(error.response.data.message)
          : "Could not submit your review.";

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-2xl font-extrabold text-[#102A56]">
          Customer Reviews
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="text-4xl font-extrabold text-[#102A56]">
            {summary.averageRating.toFixed(1)}
          </div>

          <div>
            <RatingStars rating={summary.averageRating} size={21} />

            <p className="mt-1 text-sm text-gray-500">
              {summary.totalReviews}{" "}
              {summary.totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-gray-500">
          Loading reviews...
        </div>
      ) : summary.reviews.length === 0 ? (
        <div className="py-10 text-center text-sm text-gray-500">
          No approved reviews yet. Be the first to share your experience
          after purchasing this product.
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {summary.reviews.map((review) => (
            <article key={review._id} className="py-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-gray-900">
                    {review.buyerName}
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    {formatDate(review.createdAt)}
                  </p>
                </div>

                <RatingStars rating={review.rating} />
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-gray-600">
                {review.comment}
              </p>
            </article>
          ))}
        </div>
      )}

      {!sessionPending && session && eligibleOrders.length > 0 && (
        <div className="mt-10 rounded-2xl border border-blue-100 bg-blue-50 p-6">
          <h3 className="text-lg font-bold text-[#102A56]">
            Write a Product Review
          </h3>

          <p className="mt-2 text-sm text-gray-600">
            Share your experience with other Bechedaw buyers.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {eligibleOrders.length > 1 && (
              <div>
                <label
                  htmlFor="review-order"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Select your delivered order
                </label>

                <select
                  id="review-order"
                  value={selectedOrder}
                  onChange={(event) =>
                    setSelectedOrder(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  {eligibleOrders.map((order) => (
                    <option key={order._id} value={order._id}>
                      {order.orderNumber}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-3 block text-sm font-semibold text-gray-700">
                Your Rating
              </label>

              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} out of 5`}
                    className="transition hover:scale-110"
                  >
                    <Star
                      size={30}
                      className={
                        star <= rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Your Review
              </label>

              <textarea
                id="review-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                minLength={5}
                maxLength={1000}
                rows={4}
                placeholder="Tell others about your experience..."
                required
                className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {comment.length}/1000
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedOrder}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>

            <p className="text-xs text-gray-500">
              Your review will appear publicly after administrator approval.
            </p>
          </form>
        </div>
      )}

      {!sessionPending && !session && (
        <p className="mt-8 text-center text-sm text-gray-500">
          Sign in and complete a purchase to write a review.
        </p>
      )}

      {!sessionPending &&
        session &&
        eligibleOrders.length === 0 && (
          <p className="mt-8 text-center text-sm text-gray-500">
            Only buyers with a paid and delivered order can review this
            product.
          </p>
        )}
    </section>
  );
}