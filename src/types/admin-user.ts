export type UserRole = "user" | "seller" | "admin";

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  role: UserRole;
  sellerStatus?: string;
  isBlocked: boolean;
  createdAt: string;
}

export interface AdminUsersResponse {
  success: boolean;
  message: string;
  data: AdminUser[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}