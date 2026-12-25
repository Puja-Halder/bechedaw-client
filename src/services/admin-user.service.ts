import api from "@/lib/api";
import type {
  AdminUser,
  AdminUsersResponse,
  UserRole,
} from "@/types/admin-user";

export const getAdminUsers = async (params: {
  search?: string;
  role?: UserRole | "all";
  page?: number;
  limit?: number;
}): Promise<AdminUsersResponse> => {
  const response = await api.get<AdminUsersResponse>(
    "/api/admin/users",
    {
      params: {
        search: params.search || undefined,
        role: params.role === "all" ? undefined : params.role,
        page: params.page || 1,
        limit: params.limit || 10,
      },
    }
  );

  return response.data;
};

export const updateAdminUserStatus = async (
  userId: string,
  isBlocked: boolean
): Promise<AdminUser> => {
  const response = await api.patch<{
    success: boolean;
    message: string;
    data: AdminUser;
  }>(`/api/admin/users/${userId}`, { isBlocked });

  return response.data.data;
};