import api from "@/lib/api";
import type {
  Listing,
  ListingsApiResponse,
  CatalogPagination,
} from "@/types/listing";

interface ListingApiResponse {
  success: boolean;
  message: string;
  data: Listing;
}

export interface CatalogQuery {
  search?: string;
  location?: string;
  category?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  condition?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface CatalogPageResponse {
  success: boolean;
  message: string;
  data: Listing[];
  pagination: CatalogPagination;
}

export const getListings = async (): Promise<Listing[]> => {
  const response = await api.get<ListingsApiResponse>("/api/listings");

  return response.data.data;
};

export const getCatalogListings = async (): Promise<Listing[]> => {
  const response = await api.get<ListingsApiResponse>(
    "/api/listings/catalog"
  );

  return response.data.data;
};

export const getCatalogPage = async (
  query: CatalogQuery = {}
): Promise<CatalogPageResponse> => {
  const response = await api.get<CatalogPageResponse>(
    "/api/listings/catalog",
    {
      params: query,
    }
  );

  return response.data;
};

export const getListingById = async (
  listingId: string
): Promise<Listing> => {
  const response = await api.get<ListingApiResponse>(
    `/api/listings/${listingId}`
  );

  return response.data.data;
};

export const getFeaturedListings = async (): Promise<Listing[]> => {
  const response = await api.get<ListingsApiResponse>(
    "/api/listings/featured"
  );

  return response.data.data;
};