"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  Users,
  ShieldCheck,
  ShieldBan,
  LoaderCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  getAdminUsers,
  updateAdminUserStatus,
} from "@/services/admin-user.service";
import type { AdminUser, UserRole } from "@/types/admin-user";

type RoleFilter = UserRole | "all";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<RoleFilter>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getAdminUsers({
        search,
        role,
        page,
        limit: 10,
      });

      setUsers(response.data);
      setTotal(response.pagination.total);
      setTotalPages(Math.max(1, response.pagination.totalPages));
    } catch {
      toast.error("Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [search, role, page]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      void loadUsers();
    }, 300);

    return () => clearTimeout(timeout);
  }, [loadUsers]);

  const handleBlockToggle = async (user: AdminUser) => {
    const nextStatus = !user.isBlocked;

    const confirmed = window.confirm(
      nextStatus
        ? `Are you sure you want to block ${user.name}?`
        : `Are you sure you want to unblock ${user.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(user._id);

      await updateAdminUserStatus(user._id, nextStatus);

      toast.success(
        nextStatus
          ? "User blocked successfully."
          : "User unblocked successfully."
      );

      await loadUsers();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update user status.";

      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const roleStyle = (userRole: UserRole) => {
    switch (userRole) {
      case "admin":
        return "bg-purple-100 text-purple-700";
      case "seller":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Admin Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
              Administration
            </p>
            <h1 className="text-3xl font-bold text-gray-900">
              User Management
            </h1>
            <p className="mt-2 text-gray-500">
              Manage registered users and their account access.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-5 py-3">
            <Users className="text-blue-600" size={24} />
            <div>
              <p className="text-xs text-gray-500">Total users</p>
              <p className="text-xl font-bold text-gray-900">{total}</p>
            </div>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 md:flex-row">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={19}
              />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search by name or email..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={role}
              onChange={(event) => {
                setRole(event.target.value as RoleFilter);
                setPage(1);
              }}
              className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All roles</option>
              <option value="user">Users</option>
              <option value="seller">Sellers</option>
              <option value="admin">Admins</option>
            </select>

            <button
              onClick={() => void loadUsers()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Seller status</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4">Account status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <LoaderCircle className="mx-auto animate-spin text-blue-600" size={28} />
                      <p className="mt-3 text-sm text-gray-500">
                        Loading users...
                      </p>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <UserRound className="mx-auto text-gray-300" size={36} />
                      <p className="mt-3 font-medium text-gray-700">
                        No users found
                      </p>
                      <p className="mt-1 text-sm text-gray-400">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt=""
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                              {user.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-gray-900">
                              {user.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {user.email}
                            </p>
                            {user.phone && (
                              <p className="text-xs text-gray-400">
                                {user.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${roleStyle(user.role)}`}>
                          {user.role}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm capitalize text-gray-600">
                        {user.role === "seller"
                          ? user.sellerStatus || "Not applied"
                          : "—"}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="px-6 py-4">
                        {user.isBlocked ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                            <ShieldBan size={14} />
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                            <ShieldCheck size={14} />
                            Active
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        {user.role === "admin" ? (
                          <span className="text-xs text-gray-400">
                            Admin protected
                          </span>
                        ) : (
                          <button
                            onClick={() => void handleBlockToggle(user)}
                            disabled={updatingId === user._id}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                              user.isBlocked
                                ? "bg-green-50 text-green-700 hover:bg-green-100"
                                : "bg-red-50 text-red-600 hover:bg-red-100"
                            }`}
                          >
                            {updatingId === user._id ? (
                              <LoaderCircle className="animate-spin" size={15} />
                            ) : user.isBlocked ? (
                              "Unblock"
                            ) : (
                              "Block"
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages} · {total} users
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || loading}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}