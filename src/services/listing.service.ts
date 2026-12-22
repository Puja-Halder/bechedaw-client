
import api from "@/lib/api";
import type { Listing, ListingsApiResponse } from "@/types/listing";

export const getListings = async (): Promise<Listing[]> => {
  const response = await api.get<ListingsApiResponse>("/api/listings");

  return response.data.data;
};

export const getFeaturedListings = async (): Promise<Listing[]> => {
  const response = await api.get<ListingsApiResponse>(
    "/api/listings/featured"
  );

  return response.data.data;
};
