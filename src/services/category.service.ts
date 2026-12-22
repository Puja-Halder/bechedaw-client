
import api from "@/lib/api";
import type { Category, CategoriesApiResponse } from "@/types/category";

export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get<CategoriesApiResponse>("/api/categories");

  return response.data.data;
};
