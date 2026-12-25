
import api from "@/lib/api";
import type { Listing, ListingsApiResponse } from "@/types/listing";

interface ListingApiResponse {
  success: boolean;
  message: string;
  data: Listing;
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
