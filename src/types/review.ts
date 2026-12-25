export type ReviewStatus = "pending" | "approved" | "rejected";

export interface ProductReview {
  _id: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ReviewSummary {
  reviews: ProductReview[];
  averageRating: number;
  totalReviews: number;
}

export interface ReviewEligibleOrder {
  _id: string;
  orderNumber: string;
  createdAt: string;
}

export interface ReviewEligibility {
  eligible: boolean;
  orders: ReviewEligibleOrder[];
}

export interface AdminReview {
  _id: string;
  buyerName: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
  listingTitle: string;
  listingImage: string;
  orderNumber: string;
}