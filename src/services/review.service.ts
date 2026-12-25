import api from "@/lib/api";
import type {
  AdminReview,
  ReviewEligibility,
  ReviewSummary,
  ReviewStatus,
} from "@/types/review";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const getListingReviews = async (
  listingId: string
): Promise<ReviewSummary> => {
  const response = await api.get<ApiResponse<ReviewSummary>>(
    `/api/reviews/listing/${listingId}`
  );

  return response.data.data;
};

export const getReviewEligibility = async (
  listingId: string
): Promise<ReviewEligibility> => {
  const response = await api.get<ApiResponse<ReviewEligibility>>(
    `/api/reviews/eligibility/${listingId}`
  );

  return response.data.data;
};

export const submitReview = async (data: {
  orderId: string;
  listingId: string;
  rating: number;
  comment: string;
}) => {
  const response = await api.post<ApiResponse<unknown>>(
    "/api/reviews",
    data
  );

  return response.data;
};

export const getAdminReviews = async (
  status?: ReviewStatus
): Promise<AdminReview[]> => {
  const response = await api.get<ApiResponse<AdminReview[]>>(
    "/api/admin/reviews",
    {
      params: status ? { status } : {},
    }
  );

  return response.data.data;
};

export const moderateReview = async (
  reviewId: string,
  status: "approved" | "rejected"
) => {
  const response = await api.patch<ApiResponse<unknown>>(
    `/api/admin/reviews/${reviewId}`,
    { status }
  );

  return response.data;
};