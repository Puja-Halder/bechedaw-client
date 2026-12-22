
export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
}

export interface CategoriesApiResponse {
  success: boolean;
  message: string;
  data: Category[];
}
