export type ListingCondition = "new" | "like-new" | "good" | "fair";

export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "inactive";

export interface ListingCategory {
  _id: string;
  name: string;
  slug: string;
}

export interface ListingSeller {
  _id: string;
  name: string;
  image?: string;
}

export interface ListingLocation {
  division: string;
  district: string;
  area: string;
}

export interface Listing {
  _id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: ListingCategory;
  seller: ListingSeller;
  images: string[];
  condition: ListingCondition;
  location: ListingLocation;
  status: ListingStatus;
  rejectionReason?: string;
  views: number;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ListingsApiResponse {
  success: boolean;
  message: string;
  data: Listing[];
  pagination?: CatalogPagination;
}